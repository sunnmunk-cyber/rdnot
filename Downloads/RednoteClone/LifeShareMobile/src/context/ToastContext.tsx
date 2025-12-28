import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import Toast, { ToastType } from '../components/Toast';

interface ToastOptions {
  type?: ToastType;
  duration?: number;
  action?: {
    label: string;
    onPress: () => void;
  };
}

interface ToastContextType {
  showToast: (message: string, options?: ToastOptions) => void;
  showSuccess: (message: string) => void;
  showError: (message: string, retry?: () => void) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState<ToastType>('info');
  const [duration, setDuration] = useState(3000);
  const [action, setAction] = useState<{ label: string; onPress: () => void } | undefined>();

  const showToast = useCallback((msg: string, options?: ToastOptions) => {
    setMessage(msg);
    setType(options?.type || 'info');
    setDuration(options?.duration || 3000);
    setAction(options?.action);
    setVisible(true);
  }, []);

  const showSuccess = useCallback((msg: string) => {
    showToast(msg, { type: 'success' });
  }, [showToast]);

  const showError = useCallback((msg: string, retry?: () => void) => {
    showToast(msg, { 
      type: 'error', 
      duration: 4000,
      action: retry ? { label: 'Retry', onPress: retry } : undefined
    });
  }, [showToast]);

  const showWarning = useCallback((msg: string) => {
    showToast(msg, { type: 'warning' });
  }, [showToast]);

  const showInfo = useCallback((msg: string) => {
    showToast(msg, { type: 'info' });
  }, [showToast]);

  const hideToast = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, showSuccess, showError, showWarning, showInfo, hideToast }}>
      {children}
      {visible && (
        <Toast
          visible={visible}
          message={message}
          type={type}
          duration={duration}
          onHide={hideToast}
          action={action}
        />
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
