import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { memberSchema, type Member } from '../types/member';
import {
  importImageUrlToWebP,
  isProcessedWebPUrl,
  uploadImageToWebP,
  type ImageUploadStatus,
  type ProcessedImageAsset,
} from '../services/imageService';
import ProfileImageUploader from './form/ProfileImageUploader';
import MemberFormFields from './form/MemberFormFields';

interface MemberFormProps {
  defaultValues?: Member;
  onSubmit: (data: Member, replacedImageUrls?: string[]) => void;
  onCancel?: () => void;
}

const EMPTY_FORM: Partial<Member> = {
  title: '', firstName: '', lastName: '', photo1: '', photo2: '',
  politicalParty: '', ministerPosition: '', ministry: '',
  workHistory: '', achievements: '', province: '', profileUrl: '',
};

export default function MemberForm({ defaultValues, onSubmit, onCancel }: MemberFormProps) {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<Member>({
    resolver: zodResolver(memberSchema),
    defaultValues: defaultValues || EMPTY_FORM,
  });

  const formRef = useRef<HTMLDivElement>(null);
  const [uploadStatus, setUploadStatus] = useState<ImageUploadStatus>('Waiting');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [processedMeta, setProcessedMeta] = useState<ProcessedImageAsset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [convertingField, setConvertingField] = useState<'photo1' | 'photo2' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  const photo1Value = watch('photo1');
  const photo2Value = watch('photo2');

  useEffect(() => {
    reset(defaultValues || EMPTY_FORM);
    setUploadStatus('Waiting');
    setUploadError(null);
    setProcessedMeta(null);
    setPreviewError(false);
    if (defaultValues) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [defaultValues, reset]);

  useEffect(() => {
    setPreviewError(false);
  }, [photo1Value]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleFileSelect = async (file: File) => {
    setUploadError(null);
    setProcessedMeta(null);
    try {
      const result = await uploadImageToWebP(file, setUploadStatus);
      setValue('photo1', result.url, { shouldValidate: true, shouldDirty: true });
      setProcessedMeta(result);
    } catch (error) {
      setUploadStatus('Error');
      setUploadError(error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดหรือแปลงรูปภาพได้');
    }
  };

  const handleConvertUrl = async (field: 'photo1' | 'photo2') => {
    const rawUrl = (field === 'photo1' ? photo1Value : photo2Value)?.trim();
    if (!rawUrl || isProcessedWebPUrl(rawUrl)) return;

    setUploadError(null);
    setConvertingField(field);
    try {
      const result = await importImageUrlToWebP(rawUrl, (s) => field === 'photo1' && setUploadStatus(s));
      setValue(field, result.url, { shouldValidate: true, shouldDirty: true });
      if (field === 'photo1') setProcessedMeta(result);
      showToast('นำเข้าและแปลงรูปภาพจาก URL เป็น WebP สำเร็จ');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'ไม่สามารถดาวน์โหลดรูปภาพจาก URL ได้');
      if (field === 'photo1') setUploadStatus('Error');
    } finally {
      setConvertingField(null);
    }
  };

  const handleFormSubmit = async (data: Member) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setUploadError(null);
    try {
      const nextData: Member = { ...data };
      if (nextData.photo1 && !isProcessedWebPUrl(nextData.photo1)) {
        setConvertingField('photo1');
        const res = await importImageUrlToWebP(nextData.photo1, setUploadStatus);
        nextData.photo1 = res.url;
        setProcessedMeta(res);
      }
      if (nextData.photo2 && !isProcessedWebPUrl(nextData.photo2)) {
        setConvertingField('photo2');
        const res2 = await importImageUrlToWebP(nextData.photo2);
        nextData.photo2 = res2.url;
      }

      const replacedUrls = [
        defaultValues?.photo1 && defaultValues.photo1 !== nextData.photo1 ? defaultValues.photo1 : '',
        defaultValues?.photo2 && defaultValues.photo2 !== nextData.photo2 ? defaultValues.photo2 : '',
      ].filter(Boolean);

      onSubmit(nextData, replacedUrls);
      showToast(defaultValues ? 'บันทึกการแก้ไขข้อมูลสมาชิกสำเร็จ' : 'เพิ่มสมาชิกใหม่สำเร็จ');
      if (!defaultValues) {
        reset(EMPTY_FORM);
        setUploadStatus('Waiting');
        setProcessedMeta(null);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'ไม่สามารถประมวลผลรูปภาพจาก URL ได้');
    } finally {
      setConvertingField(null);
      setIsSubmitting(false);
    }
  };

  const isProcessingImage =
    ['Uploading', 'Validating', 'Converting', 'Saving'].includes(uploadStatus) || convertingField !== null;

  return (
    <section ref={formRef} id="member-form" className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-6 w-1.5 rounded-sm bg-[#C8102E]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#171717] sm:text-xl">
            {defaultValues ? 'แก้ไขข้อมูลสมาชิก' : 'ข้อมูลสมาชิกใหม่'}
          </h2>
        </div>
        <span className="inline-flex items-center rounded border border-[#E5E7EB] bg-[#F4F5F7] px-2.5 py-1 text-xs font-medium text-[#17243A]">
          Auto WebP (512×512 · Q82)
        </span>
      </div>

      {toastMessage && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {uploadError && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-[#C8102E]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[230px_1fr]">
          <ProfileImageUploader
            photoUrl={photo1Value}
            previewError={previewError}
            onPreviewError={() => setPreviewError(true)}
            uploadStatus={uploadStatus}
            isProcessing={isProcessingImage}
            processedMeta={processedMeta}
            onFileSelect={handleFileSelect}
            onRemove={() => {
              setValue('photo1', '', { shouldValidate: true, shouldDirty: true });
              setUploadStatus('Waiting');
              setUploadError(null);
              setProcessedMeta(null);
            }}
          />

          <MemberFormFields
            register={register}
            errors={errors}
            photo1Value={photo1Value}
            photo2Value={photo2Value}
            convertingField={convertingField}
            isSubmitting={isSubmitting}
            isProcessingImage={isProcessingImage}
            isEditing={Boolean(defaultValues)}
            onConvertUrl={handleConvertUrl}
            onCancel={() => {
              reset(EMPTY_FORM);
              setUploadStatus('Waiting');
              setUploadError(null);
              setProcessedMeta(null);
              onCancel?.();
            }}
          />
        </div>
      </form>
    </section>
  );
}
