import { useState, useCallback } from 'react';

export const useToast = () => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now();
    setToast({ id, message, type });
    
    if (duration > 0) {
      setTimeout(() => {
        setToast(prev => prev?.id === id ? null : prev);
      }, duration);
    }
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return {
    toast,
    showToast,
    hideToast,
    showError: useCallback((message) => showToast(message, 'error'), [showToast]),
    showSuccess: useCallback((message) => showToast(message, 'success'), [showToast]),
    showWarning: useCallback((message) => showToast(message, 'warning'), [showToast])
  };
};
