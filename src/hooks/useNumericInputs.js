import { useEffect } from 'react';

/**
 * Hook personalizado para manejar la prevención del scroll en inputs numéricos
 */
export const useNumericInputs = () => {
  useEffect(() => {
    const handleWheel = (e) => {
      const target = e.target;
      if (target && target.matches && target.matches('input[type="number"].form-input')) {
        e.preventDefault();
      }
    };

    document.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      document.removeEventListener('wheel', handleWheel, { passive: false });
    };
  }, []);
};