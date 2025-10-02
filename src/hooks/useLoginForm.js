import { useState, useCallback } from 'react';

export const useLoginForm = () => {
  const [formData, setFormData] = useState({
    username: '', // Changed from email to username
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // Optimized with useCallback to prevent unnecessary re-renders
  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error if exists
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  }, [errors]);

  // Basic validation
  const validateForm = useCallback(() => {
    const newErrors = {};
    
    if (!formData.username?.trim()) {
      newErrors.username = 'Usuario es requerido';
    }
    
    if (!formData.password?.trim()) {
      newErrors.password = 'Contraseña es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // Reset form
  const resetForm = useCallback(() => {
    setFormData({ username: '', password: '' });
    setErrors({});
    setShowPassword(false);
  }, []);

  // Toggle password visibility
  const togglePasswordVisibility = useCallback(() => {
    setShowPassword(prev => !prev);
  }, []);

  // Check if form is valid
  const isFormValid = useCallback(() => {
    return formData.username?.trim() && formData.password?.trim();
  }, [formData.username, formData.password]);

  return {
    formData,
    errors,
    isValidating: false,
    showPassword,
    handleInputChange,
    validateForm,
    resetForm,
    togglePasswordVisibility,
    isFormValid
  };
};
