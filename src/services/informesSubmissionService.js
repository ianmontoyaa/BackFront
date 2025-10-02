import axios from 'axios';

/**
 * Servicio para el envío de informes semanales
 */

const getApiConfig = () => {
  const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8080';
  const token = localStorage.getItem('authToken');
  
  return {
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    timeout: 15000
  };
};

/**
 * Envía las actualizaciones de actividades al servidor
 * @param {Array} updates - Array de objetos con las actualizaciones de actividades
 * @returns {Promise} Respuesta del servidor
 */
export const submitInformeUpdates = async (updates) => {
  const config = getApiConfig();
  
  const response = await axios.post(
    `${config.baseURL}/api/actividades/batch-update`,
    updates,
    { 
      headers: config.headers, 
      timeout: config.timeout 
    }
  );
  
  return response.data;
};

/**
 * Envía un informe semanal completo con actividades y cargo de presupuesto
 * @param {Object} informeCompleto - Objeto con actividades y cargos
 * @param {Array} informeCompleto.actividades - Array de actualizaciones de actividades
 * @param {Array} informeCompleto.cargos - Array de objetos CargoPresupuestoRequest
 * @returns {Promise} Respuesta del servidor
 */
export const submitInformeSemanal = async (informeCompleto) => {
  const config = getApiConfig();
  
  const response = await axios.post(
    `${config.baseURL}/api/actividades/informes/semanal`,
    informeCompleto,
    { 
      headers: config.headers, 
      timeout: config.timeout 
    }
  );
  
  return response.data;
};