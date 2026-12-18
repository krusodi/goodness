import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300 no-print">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-[16px] shadow-lg border-2 text-xs sm:text-sm font-medium text-[#334155] ${
          toast.type === 'error'
            ? 'bg-[#FFE8EF] border-[#FFBFD3]'
            : toast.type === 'info'
            ? 'bg-[#E8F6FE] border-[#A7D8F5]'
            : 'bg-[#E9F9F0] border-[#B8E8CE]'
        }`}
      >
        {toast.type === 'error' ? (
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
        ) : toast.type === 'info' ? (
          <Info className="w-4 h-4 text-sky-600 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
};
