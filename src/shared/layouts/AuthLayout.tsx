import React from 'react';
import { ToastContainer } from '../components/common/Toast';
import { ToastMessage } from '../hooks/useToast';
import { Language, ScreenType } from '../types';

interface AuthLayoutProps {
  children: React.ReactNode;
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenCreateModal: () => void;
  toasts: ToastMessage[];
  onRemoveToast: (id: string) => void;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  currentScreen,
  onNavigate,
  language,
  onToggleLanguage,
  onOpenCreateModal,
  toasts,
  onRemoveToast,
}) => {
  return (
    <div className="min-h-screen bg-auth-gradient flex flex-col items-center justify-center p-4">
      <ToastContainer toasts={toasts} onRemove={onRemoveToast} />
      <div className="w-full flex justify-center py-6">
        {children}
      </div>
    </div>
  );
};
