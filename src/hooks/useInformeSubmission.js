import { useState } from 'react';
import { transformToInformeCompleto } from '../utils/informesStep3Utils';
import { submitInformeSemanal } from '../services/informesSubmissionService';

/**
 * Hook personalizado para manejar el envío del informe semanal
 * @param {Function} onFinish - Callback a ejecutar cuando el envío sea exitoso
 * @returns {Object} Estado y funciones para manejar el envío
 */
export const useInformeSubmission = (onFinish) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleGenerateReport = async (informeData, proyectosData, novedadesData = []) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const informeCompleto = transformToInformeCompleto(informeData, proyectosData, novedadesData);
      
      // Permitir envío si hay actividades O si hay cargos de presupuesto
      const tieneActividades = informeCompleto.actividades.length > 0;
      const tieneCargosPresupuesto = informeCompleto.cargos.length > 0;
      
      if (!tieneActividades && !tieneCargosPresupuesto) {
        throw new Error('No hay actividades ni cargo de presupuesto para actualizar');
      }

      const response = await submitInformeSemanal(informeCompleto);
      
      setSubmitSuccess(true);
      
      setTimeout(() => {
        onFinish(response);
      }, 2000);

    } catch (err) {
      console.error('Error enviando informe:', err);
      setSubmitError(err.response?.data?.message || err.message || 'Error al generar el informe');
    }

    setIsSubmitting(false);
  };

  const resetSubmissionState = () => {
    setIsSubmitting(false);
    setSubmitError(null);
    setSubmitSuccess(false);
  };

  return {
    isSubmitting,
    submitError,
    submitSuccess,
    handleGenerateReport,
    resetSubmissionState
  };
};