import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { AttendanceView } from './components/AttendanceView';
import { StudentManagementView } from './components/StudentManagementView';
import { MeritRecordView } from './components/MeritRecordView';
import { DemeritRecordView } from './components/DemeritRecordView';
import { ReportsView } from './components/ReportsView';
import { AdminManagementView } from './components/AdminManagementView';
import { LoginModal } from './components/LoginModal';
import { AcademicYearModal } from './components/AcademicYearModal';
import { Top3ColorModal } from './components/Top3ColorModal';
import { BehaviorPresetModal } from './components/BehaviorPresetModal';
import { FooterDescriptionModal } from './components/FooterDescriptionModal';
import { Toast } from './components/Toast';
import { KawaiiSkyDecor } from './components/KawaiiMascot';
import { Pencil, Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const {
    activeTab,
    settings,
    academicYearModalOpen,
    setAcademicYearModalOpen,
    top3ColorModalOpen,
    setTop3ColorModalOpen,
    behaviorModalOpen,
    setBehaviorModalOpen
  } = useApp();
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<string | null>(null);
  const [editFooterModalOpen, setEditFooterModalOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col font-sans relative text-[#334155]">
      <KawaiiSkyDecor />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            onSelectStudent={(studentId) => setSelectedStudentForReport(studentId)}
          />
        )}
        {activeTab === 'attendance' && <AttendanceView />}
        {activeTab === 'students' && <StudentManagementView />}
        {activeTab === 'merit' && <MeritRecordView />}
        {activeTab === 'demerit' && <DemeritRecordView />}
        {activeTab === 'reports' && (
          <ReportsView initialStudentId={selectedStudentForReport} />
        )}
        {activeTab === 'admin' && <AdminManagementView />}
      </main>

      {/* Footer */}
      <footer className="no-print mt-auto border-t-2 border-[#A7D8F5]/60 bg-white/85 backdrop-blur-sm py-6 text-center text-xs text-[#334155]">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-[#334155] flex items-center justify-center gap-1.5 text-sm">
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-300 shrink-0" />
            <span>{settings.system_name} · {settings.school_name}</span>
          </p>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <p className="text-slate-600 max-w-2xl text-[11px] sm:text-xs">
              {settings.system_description || 'ระบบสนับสนุนการพัฒนาคุณธรรม จริยธรรม และวินัยเชิงบวกสำหรับนักเรียนชั้นประถมศึกษา'}
            </p>
            <button
              type="button"
              onClick={() => setEditFooterModalOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-800 hover:text-sky-900 bg-[#E8F6FE] hover:bg-[#A7D8F5]/50 px-3 py-1 rounded-[14px] border border-[#A7D8F5] transition-all cursor-pointer shadow-2xs hover:-translate-y-0.5"
              title="แก้ไขข้อความท้ายเว็บนี้"
            >
              <Pencil className="w-3 h-3 text-sky-600" />
              <span>แก้ไขข้อความ</span>
            </button>
          </div>
        </div>
      </footer>

      <LoginModal />
      <AcademicYearModal
        isOpen={academicYearModalOpen}
        onClose={() => setAcademicYearModalOpen(false)}
      />
      <Top3ColorModal
        isOpen={top3ColorModalOpen}
        onClose={() => setTop3ColorModalOpen(false)}
      />
      <BehaviorPresetModal
        isOpen={behaviorModalOpen}
        onClose={() => setBehaviorModalOpen(false)}
      />
      <FooterDescriptionModal
        isOpen={editFooterModalOpen}
        onClose={() => setEditFooterModalOpen(false)}
      />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
