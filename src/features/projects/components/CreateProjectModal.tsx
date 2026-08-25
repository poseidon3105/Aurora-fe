import React, { useState } from 'react';
import { FolderPlus, AlertCircle } from 'lucide-react';
import { Language } from '../../../shared/types';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (data: { name: string; description?: string; startDate?: string; endDate?: string }) => void;
  language: Language;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject,
  language,
}) => {
  const isVi = language === 'vi';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg(isVi ? 'Vui lòng nhập tên dự án' : 'Please enter project name');
      return;
    }
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      setErrorMsg(isVi ? 'Ngày kết thúc phải sau ngày bắt đầu' : 'End date must be after start date');
      return;
    }
    onCreateProject({
      name: name.trim(),
      description: description.trim() || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
    setName('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#c3c6d6]/60 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
        <div className="px-6 py-4 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-[#0052cc]" />
            <h2 className="text-base font-bold text-[#051a3e]">
              {isVi ? 'Tạo Dự án Mới' : 'Create New Project'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
              {isVi ? 'Tên Dự án *' : 'Project Name *'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={isVi ? 'VD: Cổng thanh toán & Ví điện tử' : 'e.g. Payments Gateway & Wallet'}
              className="w-full text-xs sm:text-sm bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
              {isVi ? 'Mô tả mục tiêu dự án' : 'Description'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isVi ? 'Mô tả ngắn gọn về phạm vi và kết quả mong đợi...' : 'Brief summary of project scope and deliverables...'}
              className="w-full text-xs bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Ngày bắt đầu' : 'Start Date'}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs bg-[#f1f3ff] border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Ngày kết thúc (dự kiến)' : 'Target End Date'}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs bg-[#f1f3ff] border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {isVi ? 'Hủy' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {isVi ? 'Tạo Dự án' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
