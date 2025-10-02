import React, { useReducer, useEffect, useMemo, useCallback } from 'react';
import authService from '../services/authService';
import { authReducer, initialState } from './authReducer';
import { AuthContext } from './AuthContextBase';

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const checkAuth = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const isAuth = await authService.isAuthenticated();
        if (isAuth) {
          const user = authService.getCurrentUser();
          const token = localStorage.getItem('authToken');
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: { user, token }
          });
        } else {
          dispatch({ type: 'LOGOUT' });
        }
      } catch (error) {
        console.error('❌ Error verificando autenticación:', error);
        await authService.logout();
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        dispatch({ type: 'LOGOUT' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    checkAuth();
  }, []);

  // Función de login optimizada con useCallback
  const login = useCallback(async (credentials) => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      const result = await authService.login(credentials);
      
      if (result.success) {
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: result.data
        });
        return { success: true };
      } else {
        dispatch({
          type: 'LOGIN_FAILURE',
          payload: result.error
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error capturado en AuthContext login:', error);
      const errorMessage = 'Error de conexión. Intenta nuevamente.';
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage
      });
      return { success: false, error: errorMessage };
    }
  }, []);

  const logout = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      // Asegurar que el estado se resetea completamente
      dispatch({ type: 'LOGOUT' });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Limpiar errores
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Renovar token
  const refreshToken = useCallback(async () => {
    try {
      const newToken = await authService.refreshToken();
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: state.user,
          token: newToken
        }
      });
      return newToken;
    } catch (error) {
      await logout();
      throw error;
    }
  }, [state.user, logout]);

  // Memorizar el valor del contexto para evitar re-renders innecesarios
  const value = useMemo(() => ({
    ...state,
    login,
    logout,
    clearError,
    refreshToken
  }), [state, login, logout, clearError, refreshToken]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
export default AuthProvider;
