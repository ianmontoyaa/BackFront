import { useState, useEffect } from 'react';
import semanasService from '../services/semanasService';

/**
 * Hook para gestionar las horas máximas permitidas en una semana
 * @param {number} numeroSemana - Número de la semana para consultar
 * @returns {Object} Estado y funciones para gestionar horas máximas semanales
 */
export const useSemanasHoras = (numeroSemana) => {
  const [horasMaximas, setHorasMaximas] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHorasMaximas = async (semana) => {
    if (!semana || semana <= 0) {
      setError('Número de semana inválido');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await semanasService.getHorasMaximasSemana(semana);
      
      if (result.success) {
        setHorasMaximas(result.data);
      } else {
        setError(result.error || 'Error al obtener las horas máximas');
        setHorasMaximas(null);
      }
    } catch (err) {
      setError('Error inesperado al consultar las horas máximas');
      setHorasMaximas(null);
      console.error('Error en useSemanasHoras:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar datos automáticamente cuando cambie el número de semana
  useEffect(() => {
    if (numeroSemana && numeroSemana > 0) {
      fetchHorasMaximas(numeroSemana);
    }
  }, [numeroSemana]);

  /**
   * Reintentar la carga de horas máximas
   */
  const retry = () => {
    if (numeroSemana) {
      fetchHorasMaximas(numeroSemana);
    }
  };

  /**
   * Verificar si las horas totales exceden el límite semanal
   * @param {number} horasTotales - Total de horas a validar
   * @returns {Object} Resultado de la validación
   */
  const validarHorasTotales = (horasTotales) => {
    if (horasMaximas === null) {
      return {
        valid: true, // Si no tenemos límite, asumimos válido
        excede: false,
        mensaje: null
      };
    }

    const excede = horasTotales > horasMaximas;
    
    return {
      valid: !excede,
      excede,
      horasMaximas,
      horasTotales,
      diferencia: excede ? horasTotales - horasMaximas : horasMaximas - horasTotales,
      mensaje: excede 
        ? `Se exceden las horas máximas semanales por ${(horasTotales - horasMaximas).toFixed(1)} horas`
        : null
    };
  };

  return {
    horasMaximas,
    loading,
    error,
    retry,
    validarHorasTotales,
    hasData: horasMaximas !== null
  };
};