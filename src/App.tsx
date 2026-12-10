import { useState } from 'react';
import { Bell, Menu } from 'lucide-react';
import Sidebar, { type NavSection } from './component/Sidebar';
import MobileBottomNav from './component/MobileBottomNav';
import HeroHeader from './component/HeroHeader';
import ActionTiles from './component/ActionTiles';
import MemberForm from './component/MemberForm';
import MemberList from './component/MemberList';
import ImportModal from './component/modals/ImportModal';
import SettingsModal from './component/modals/SettingsModal';
import type { Member } from './types/member';
import {
  exportMembersToJson,
  importMembersFromJsonFile,
  loadAllMpsData,
  loadSampleMpsData,
} from './utils/dataLoader';
import { deleteImageIfUnused } from './services/imageService';

function deduplicateMembers(memberArray: Member[]): Member[] {
  const map = new Map<string, Member>();
  for (const m of memberArray) {
    const key = m.mpId || `${m.firstName} ${m.lastName}`;
    if (!map.has(key)) map.set(key, m);
  }
  return Array.from(map.values());
}

export default function App() {
  const [members, setMembers] = useState<Member[]>(() => deduplicateMembers(loadSampleMpsData(10)));
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [showImportModal, setShowImportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isImportingFile, setIsImportingFile] = useState(false);
  const [importProgress, setImportProgress] = useState<{ done: number; total: number } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleAddOrEdit = (data: Member, replacedImageUrls?: string[]) => {
    if (editingId !== null) {
      const updated = members.map((m) => (m.id === editingId ? { ...m, ...data, id: editingId } : m));
      setMembers(updated);
      setEditingId(null);
      replacedImageUrls?.forEach((url) => void deleteImageIfUnused(url, updated, editingId));
      return;
    }

    const exists = members.some(
      (m) =>
        (m.mpId && data.mpId && m.mpId === data.mpId) ||
        `${m.firstName} ${m.lastName}` === `${data.firstName} ${data.lastName}`
    );
    if (!exists) {
      setMembers((prev) => [{ ...data, id: Date.now() + Math.random() }, ...prev]);
    } else {
      alert(`สมาชิก "${data.title} ${data.firstName} ${data.lastName}" มีอยู่แล้วในระบบ`);
    }
  };

  const handleDelete = (id: number) => {
    const target = members.find((m) => m.id === id);
    if (!target) return;
    if (!window.confirm(`ยืนยันการลบข้อมูล "${target.title} ${target.firstName} ${target.lastName}" ออกจากระบบ?`)) {
      return;
    }

    const remaining = members.filter((m) => m.id !== id);
    setMembers(remaining);
    if (editingId === id) setEditingId(null);
    if (target.photo1) void deleteImageIfUnused(target.photo1, remaining, id);
    if (target.photo2) void deleteImageIfUnused(target.photo2, remaining, id);
  };

  const handleImportSample = () => {
    try {
      setMembers(deduplicateMembers(loadSampleMpsData(10)));
      setShowImportModal(false);
    } catch {
      setImportError('เกิดข้อผิดพลาดในการนำเข้าข้อมูลตัวอย่าง');
    }
  };

  const handleImportAll = () => {
    try {
      setMembers(deduplicateMembers(loadAllMpsData()));
      setShowImportModal(false);
    } catch {
      setImportError('เกิดข้อผิดพลาดในการนำเข้าข้อมูลทั้งหมด');
    }
  };

  const handleUploadJson = async (file: File) => {
    setIsImportingFile(true);
    setImportError(null);
    setImportProgress({ done: 0, total: 1 });
    try {
      const imported = await importMembersFromJsonFile(file, (done, total) => setImportProgress({ done, total }));
      setMembers((prev) => deduplicateMembers([...imported, ...prev]));
      setShowImportModal(false);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'ไม่สามารถนำเข้าไฟล์ข้อมูลได้');
    } finally {
      setIsImportingFile(false);
      setImportProgress(null);
    }
  };

  const handleSelectNav = (section: NavSection) => {
    setActiveSection(section);
    if (section === 'dashboard') window.scrollTo({ top: 0, behavior: 'smooth' });
    else if (section === 'directory') document.getElementById('member-directory')?.scrollIntoView({ behavior: 'smooth' });
    else if (section === 'import') { setImportError(null); setShowImportModal(true); }
    else if (section === 'all-data') {
      handleImportAll();
      document.getElementById('member-directory')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'settings') setShowSettingsModal(true);
  };

  const editingMember = members.find((m) => m.id === editingId);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F4F5F7] text-[#171717]">
      {/* Top Global Thai Tricolor Bar */}
      <div
        className="sticky top-0 z-50 h-1.5 w-full shadow-2xs"
        style={{
          background:
            'linear-gradient(180deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
        }}
        aria-hidden="true"
      />

      <Sidebar
        activeSection={activeSection}
        memberCount={members.length}
        onSelectSection={handleSelectNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Top Navigation Bar (White Clean Government Header) */}
      <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white shadow-2xs lg:hidden">
        <div className="flex h-14 items-center justify-between px-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#17243A] active:bg-[#F4F5F7]"
            aria-label="เปิดเมนู"
          >
            <Menu className="h-5 w-5" />
          </button>

          <img
            src="/logo.webp"
            alt="ทำเนียบสมาชิกสภาผู้แทนราษฎร"
            className="h-9 w-auto max-w-[180px] object-contain"
          />

          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#17243A] active:bg-[#F4F5F7]"
            aria-label="การตั้งค่าและการแจ้งเตือน"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#A51931]" aria-hidden="true" />
          </button>
        </div>

        {/* Tricolor Bar under Mobile Header */}
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
          }}
          aria-hidden="true"
        />
      </header>

      <main className="flex flex-1 flex-col pb-20 lg:pb-0 lg:pl-60">
        <div className="mx-auto w-full max-w-[1320px] flex-1 space-y-5 px-4 py-5 sm:px-6 lg:px-8">
          <HeroHeader />
          <ActionTiles
            onNewMember={() => {
              setEditingId(null);
              setActiveSection('dashboard');
              document.getElementById('member-form')?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenImport={() => {
              setImportError(null);
              setShowImportModal(true);
            }}
          />
          <MemberForm
            defaultValues={editingMember}
            onSubmit={handleAddOrEdit}
            onCancel={() => setEditingId(null)}
          />
          <MemberList
            members={members}
            onEdit={(id) => { setEditingId(id); setActiveSection('dashboard'); }}
            onDelete={handleDelete}
          />
        </div>

        {/* Official Government Footer */}
        <footer className="mt-8 border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-6 py-4 text-xs text-[#6B7280] sm:flex-row">
            <p>© 2568 สำนักงานเลขาธิการสภาผู้แทนราษฎร · ระบบทำเนียบสมาชิกสภาผู้แทนราษฎร</p>
            <div className="flex items-center gap-1.5 font-medium">
              <span className="text-[#A51931]">แดง</span>·
              <span className="text-[#94A3B8]">ขาว</span>·
              <span className="text-[#1D2B53]">น้ำเงิน</span>·
              <span className="text-[#94A3B8]">ขาว</span>·
              <span className="text-[#A51931]">แดง</span>
            </div>
          </div>
          <div
            className="h-1.5 w-full"
            style={{
              background:
                'linear-gradient(180deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
            }}
            aria-hidden="true"
          />
        </footer>
      </main>

      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={handleSelectNav}
      />

      {showImportModal && (
        <ImportModal
          memberCount={members.length}
          isImporting={isImportingFile}
          progress={importProgress}
          error={importError}
          onImportAll={handleImportAll}
          onImportSample={handleImportSample}
          onUploadJson={handleUploadJson}
          onExportJson={() => exportMembersToJson(members)}
          onClose={() => setShowImportModal(false)}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          onExportJson={() => exportMembersToJson(members)}
          onClose={() => setShowSettingsModal(false)}
        />
      )}
    </div>
  );
}
